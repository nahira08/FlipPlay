<?php

namespace App\Http\Controllers;

use App\Models\Media;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use App\Http\Requests\StoreMediaRequest;
use App\Http\Resources\MediaResource;

class MediaController extends Controller
{
    // Menampilkan seluruh media dan pencarian judul
    public function index(Request $request)
    {
        $query = Media::with('users');

        if ($request->filled('search')) {
            $query->where(
                'title',
                'like',
                '%' . $request->search . '%'
            );
        }

        $media = $query->paginate(10);

        return MediaResource::collection($media);
    }

    // Menambahkan media baru
    public function store(StoreMediaRequest $request)
    {
        $data = $request->validated();

        if ($request->hasFile('thumbnail_path')) {
            $data['thumbnail_path'] = $request
                ->file('thumbnail_path')
                ->store('thumbnails', 'public');
        }

        $media = Media::create($data);

        return (new MediaResource($media->refresh()))
            ->response()
            ->setStatusCode(201);
    }

    // Menampilkan detail satu media
    public function show(Media $media)
    {
        return new MediaResource(
            $media->load('users')
        );
    }

    // Memperbarui data media
    public function update(
        StoreMediaRequest $request,
        Media $media
    ) {
        $data = $request->validated();

        unset($data['thumbnail_path']);

        $oldPath = $media->thumbnail_path;

        if ($request->hasFile('thumbnail_path')) {
            $data['thumbnail_path'] = $request
                ->file('thumbnail_path')
                ->store('thumbnails', 'public');
        }

        $media->update($data);

        if (isset($data['thumbnail_path']) && $oldPath) {
            Storage::disk('public')->delete($oldPath);
        }

        return new MediaResource($media->refresh());
    }

    // Menghapus media
    public function destroy(Media $media)
    {
        $thumbnailPath = $media->thumbnail_path;

        $media->delete();

        if ($thumbnailPath) {
            Storage::disk('public')->delete($thumbnailPath);
        }

        return response()->json([
            'message' => 'Media berhasil dihapus',
        ]);
    }
}