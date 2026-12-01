<?php

session_start();
setcookie(session_name(), '', time() - 3600, '/');
session_destroy();

// Generate a nonce for the logout page. This is the only one to use inline JavaScript other than the testing page.
$nonce = base64_encode(random_bytes(16));

//header("Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-$nonce'; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'");
header("Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-$nonce'; img-src 'self' data:; object-src 'none'; form-action 'self'; frame-ancestors 'none'");

?>
<!DOCTYPE html>
<html>
<head>
  <title>Logout</title>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <!-- Resets local storage, since user is logging out. -->
  <script nonce="<?php echo $nonce;?>">
      localStorage.clear();
  </script>
</head>
<body>
  <p>You are now logged out.</p>
  <p><a href="../login">Go to login page</a></p>
</body>
</html>
