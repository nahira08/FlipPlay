<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Media extends Model
{
    protected $table = 'media';

    protected $fillable = [
        'title',
        'genre',
        'year',
        'type',
        'thumbnail_path',
    ];

    public function users()
    {
        return $this->belongsToMany(
            User::class,
            'media_user'
        )->withTimestamps();
    }
}