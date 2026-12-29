<?php

namespace App\Http\Controllers;

use App\Models\Media;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use App\Http\Requests\StoreMediaRequest;
use App\Http\Resources\MediaResource;

class MediaController extends Controller
{
    // =====================================
    // MENAMPILKAN SELURUH MEDIA
    // =====================================

    public function index(Request $request)
    {
        $query = Media::query();

        // PENCARIAN BERDASARKAN JUDUL
        if ($request->filled('search')) {

            $query->where(
                'title',
                'like',
                '%' . $request->search . '%'
            );

        }

        // PAGINATION
        $media = $query->paginate(10);

        return MediaResource::collection($media);
    }


    // =====================================
    // MENAMBAHKAN MEDIA BARU
    // =====================================

    public function store(StoreMediaRequest $request)
    {
        $data = $request->validated();

        // UPLOAD THUMBNAIL
        if ($request->hasFile('thumbnail_path')) {

            $data['thumbnail_path'] = $request
                ->file('thumbnail_path')
                ->store('thumbnails', 'public');

        }

        // SIMPAN MEDIA
        $media = Media::create($data);

        return (new MediaResource($media->refresh()))
            ->response()
            ->setStatusCode(201);
    }


    // =====================================
    // MENAMPILKAN DETAIL MEDIA
    // =====================================

    public function show(Media $media)
    {
        return new MediaResource($media);
    }


    // =====================================
    // MEMPERBARUI MEDIA
    // =====================================

    public function update(
        StoreMediaRequest $request,
        Media $media
    ) {

        $data = $request->validated();

        // SIMPAN PATH THUMBNAIL LAMA
        $oldPath = $media->thumbnail_path;

        // UPLOAD THUMBNAIL BARU JIKA ADA
        if ($request->hasFile('thumbnail_path')) {

            $data['thumbnail_path'] = $request
                ->file('thumbnail_path')
                ->store('thumbnails', 'public');

        } else {

            unset($data['thumbnail_path']);

        }

        // UPDATE DATA MEDIA
        $media->update($data);

        // HAPUS THUMBNAIL LAMA
        if (
            isset($data['thumbnail_path']) &&
            $oldPath
        ) {

            Storage::disk('public')->delete($oldPath);

        }

        return new MediaResource($media->refresh());
    }


    // =====================================
    // MENGHAPUS MEDIA
    // =====================================

    public function destroy(Media $media)
    {
        $thumbnailPath = $media->thumbnail_path;

        $media->delete();

        // HAPUS FILE THUMBNAIL
        if ($thumbnailPath) {

            Storage::disk('public')->delete($thumbnailPath);

        }

        return response()->json([

            'message' => 'Media berhasil dihapus',

        ]);
    }
}
