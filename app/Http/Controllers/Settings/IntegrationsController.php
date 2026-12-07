<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\IntegrationsUpdateRequest;
use App\Settings\AnalyticsSettings;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class IntegrationsController extends Controller
{
    /**
     * Show the integrations page. The private key is never sent, only whether one is saved.
     */
    public function edit(AnalyticsSettings $analytics): Response
    {
        return Inertia::render('settings/integrations', [
            'analytics' => [
                'propertyId' => $analytics->property_id,
                'clientEmail' => $analytics->client_email,
                'hasPrivateKey' => filled($analytics->private_key),
                'configured' => $analytics->configured(),
            ],
        ]);
    }

    /**
     * Save the Google Analytics connection.
     */
    public function update(IntegrationsUpdateRequest $request, AnalyticsSettings $analytics): RedirectResponse
    {
        $analytics->property_id = $request->validated('property_id');
        $analytics->client_email = $request->validated('client_email');

        if (filled($request->validated('private_key'))) {
            // Pasted from the JSON file, the key may still carry literal \n.
            $analytics->private_key = str_replace('\n', "\n", trim($request->validated('private_key')));
        }

        $analytics->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Google Analytics saved.')]);

        return to_route('integrations.edit');
    }

    /**
     * Remove the Google Analytics connection.
     */
    public function destroy(AnalyticsSettings $analytics): RedirectResponse
    {
        $analytics->property_id = null;
        $analytics->client_email = null;
        $analytics->private_key = null;
        $analytics->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Google Analytics disconnected.')]);

        return to_route('integrations.edit');
    }
}
