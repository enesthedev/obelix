<?php

test('returns a successful response', function () {
    installed();

    $response = $this->get(route('home'));

    $response->assertOk();
});
