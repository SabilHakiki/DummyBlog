<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Cross-Origin Resource Sharing (CORS)
    |--------------------------------------------------------------------------
    |
    | These settings are used by the HandleCors middleware so browsers on
    | other origins (e.g. the React dev server at http://localhost:5173)
    | can call this API at http://127.0.0.1:8000.
    |
    | Allowed origins below are the default dev origins. Adjust them for your
    | setup.
    |
    */

    'paths' => ['api/*', 'storage/*'],

    'allowed_origins' => [
        'http://localhost:5173',
        'http://localhost:4173',
        'http://127.0.0.1:5173',
    ],

    'allowed_origins_patterns' => [],

    'allowed_methods' => ['HEAD', 'GET', 'POST', 'PUT', 'PATCH', 'DELETE'],

    'allowed_headers' => [
        'Content-Type',
        'X-Requested-With',
        'Accept',
        'Authorization',
        'Origin',
        'X-CSRF-Token',
        'X-View-Token',
    ],

    'allowed_credentials' => false,

    'exposed_headers' => [],

    'max_age' => 0,

];
