<?php

namespace Tests\Fixtures;

use App\Models\Concerns\HasRichContent;
use App\Support\RichText\RichText;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Spatie\MediaLibrary\HasMedia;

/** A model written in the editor, for testing the editor's backend pieces. */
#[Fillable(RichText::FIELDS)]
class Article extends Model implements HasMedia
{
    use HasRichContent;

    /** @var list<string> */
    public array $translatable = RichText::FIELDS;

    public static function createTable(): void
    {
        Schema::create('articles', function (Blueprint $table) {
            $table->id();

            foreach (RichText::FIELDS as $field) {
                $table->json($field)->nullable();
            }

            $table->timestamps();
        });
    }
}
