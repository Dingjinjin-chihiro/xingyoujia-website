<?php
declare(strict_types=1);

/**
 * Inquiry handler for dgxingyoujia.com
 * Accepts POST (JSON or form-encoded) and emails the sales inbox.
 */

const RECIPIENT      = 'ceolu@xingyoujia.cn';      // <-- change to the inbox that should receive inquiries
const FROM_ADDRESS   = 'website@xingyoujia.cn';    // must be a mailbox on your own domain
const SUBJECT_PREFIX = '[RFQ] ';
const MAX_BODY_BYTES = 65536;

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function respond(int $code, array $payload): void {
    http_response_code($code);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    respond(405, ['ok' => false, 'error' => 'Use POST to submit an inquiry.']);
}

$declared = (int)($_SERVER['CONTENT_LENGTH'] ?? 0);
if ($declared > MAX_BODY_BYTES) {
    respond(413, ['ok' => false, 'error' => 'That inquiry is larger than 64 KB. Please shorten the message or email us directly.']);
}

$raw = file_get_contents('php://input', false, null, 0, MAX_BODY_BYTES + 1);
if ($raw === false) {
    respond(400, ['ok' => false, 'error' => 'Could not read the request body.']);
}
if (strlen($raw) > MAX_BODY_BYTES) {
    respond(413, ['ok' => false, 'error' => 'That inquiry is larger than 64 KB. Please shorten the message or email us directly.']);
}
$data = json_decode($raw, true);
if (!is_array($data)) {
    $data = $_POST;
}
if (!is_array($data)) {
    respond(400, ['ok' => false, 'error' => 'Malformed request.']);
}

/** Trim, strip CR/LF (header-injection safe) and cap length. */
function field(array $data, string $key, int $max = 200): string {
    $value = isset($data[$key]) && is_scalar($data[$key]) ? (string)$data[$key] : '';
    $value = str_replace(["\r", "\n", "\0"], ' ', $value);
    $value = trim(preg_replace('/\s+/u', ' ', $value) ?? '');
    return function_exists('mb_substr') ? mb_substr($value, 0, $max) : substr($value, 0, $max);
}

/** Same as field() but keeps line breaks (used for the free-text message). */
function multiline(array $data, string $key, int $max = 4000): string {
    $value = isset($data[$key]) && is_scalar($data[$key]) ? (string)$data[$key] : '';
    $value = str_replace(["\r", "\0"], '', $value);
    $value = trim($value);
    return function_exists('mb_substr') ? mb_substr($value, 0, $max) : substr($value, 0, $max);
}

// Honeypot: silently accept bots, never send mail.
if (field($data, '_honey', 20) !== '') {
    respond(200, ['ok' => true]);
}

$name    = field($data, 'name', 120);
$company = field($data, 'company', 160);
$email   = field($data, 'email', 180);
$phone   = field($data, 'phone', 60);
$country = field($data, 'country', 80);
$qty     = field($data, 'quantity', 80);
$process = field($data, 'process', 80);
$material= field($data, 'material', 80);
$part    = field($data, 'part', 160);
$message = multiline($data, 'message', 4000);
$page    = field($data, 'page', 200);

$errors = [];
if ($name === '')  { $errors['name'] = 'Please tell us your name.'; }
if ($message === '') { $errors['message'] = 'Please describe the part or project.'; }
if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'Please give a valid email address.';
}
if ($errors) {
    respond(422, ['ok' => false, 'error' => reset($errors), 'fields' => $errors]);
}

$subject = SUBJECT_PREFIX . ($part !== '' ? $part : 'Website inquiry') . ' - ' . $name;

$lines = [
    'New inquiry from the website',
    '---------------------------',
    'Name:      ' . $name,
    'Company:   ' . ($company !== '' ? $company : '-'),
    'Email:     ' . $email,
    'Phone/WA:  ' . ($phone !== '' ? $phone : '-'),
    'Country:   ' . ($country !== '' ? $country : '-'),
    'Quantity:  ' . ($qty !== '' ? $qty : '-'),
    'Process:   ' . ($process !== '' ? $process : '-'),
    'Material:  ' . ($material !== '' ? $material : '-'),
    'Part:      ' . ($part !== '' ? $part : '-'),
    '',
    'Message:',
    $message,
    '',
    '--',
    'Page: ' . ($page !== '' ? $page : ($_SERVER['HTTP_REFERER'] ?? '-')),
    'IP:   ' . ($_SERVER['REMOTE_ADDR'] ?? '-'),
    'Time: ' . gmdate('Y-m-d H:i:s') . ' UTC',
];
$body = implode("\r\n", $lines);
// Normalise the whole body to CRLF, including line breaks inside the customer message.
$body = str_replace(["\r\n", "\r"], "\n", $body);
$body = str_replace("\n", "\r\n", $body);

$headers = [
    'From: Website <' . FROM_ADDRESS . '>',
    'Reply-To: ' . $email,
    'Content-Type: text/plain; charset=UTF-8',
    'X-Mailer: PHP/' . phpversion(),
];

$encodedSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';
$sent = @mail(RECIPIENT, $encodedSubject, $body, implode("\r\n", $headers));

if (!$sent) {
    error_log('[RFQ] mail() failed for ' . $email . ' subject=' . $subject);
    respond(500, ['ok' => false, 'error' => 'The mail server did not accept the message. Please email ' . RECIPIENT . ' directly.']);
}

respond(200, ['ok' => true]);
