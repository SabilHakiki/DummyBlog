<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class ImageOptimizer
{
    private const MAX_WIDTH = 1600;

    /**
     * Simpan gambar ter-upload ke disk public/articles.
     * Bila GD tersedia, gambar di-resize maks. 1600px dan disimpan sebagai
     * WebP agar ukurannya kecil. Bila gagal dengan alasan apa pun,
     * file asli tetap disimpan (perilaku lama).
     */
    public function store(UploadedFile $file): string
    {
        $stored = $file->store('articles', 'public');

        if (! extension_loaded('gd') || ! function_exists('imagewebp')) {
            return $stored;
        }

        try {
            $path = Storage::disk('public')->path($stored);
            $info = @getimagesize($path);

            if ($info === false || ($info[0] ?? 0) <= self::MAX_WIDTH) {
                return $stored;
            }

            $mime = $info['mime'] ?? '';
            $source = match ($mime) {
                'image/jpeg' => @imagecreatefromjpeg($path),
                'image/png' => @imagecreatefrompng($path),
                'image/webp' => function_exists('imagecreatefromwebp') ? @imagecreatefromwebp($path) : false,
                default => false,
            };

            if ($source === false) {
                return $stored;
            }

            $width = imagesx($source);
            $height = imagesy($source);
            $newWidth = self::MAX_WIDTH;
            $newHeight = (int) round($height * (self::MAX_WIDTH / $width));

            $resized = imagecreatetruecolor($newWidth, $newHeight);
            imagealphablending($resized, false);
            imagesavealpha($resized, true);
            imagecopyresampled($resized, $source, 0, 0, 0, 0, $newWidth, $newHeight, $width, $height);

            $webpPath = preg_replace('/\.(jpe?g|png)$/i', '.webp', $path);

            if ($webpPath && imagewebp($resized, $webpPath, 82)) {
                imagedestroy($source);
                imagedestroy($resized);
                Storage::disk('public')->delete($stored);

                return self::replacePath($webpPath, Storage::disk('public'));
            }

            imagedestroy($source);
            imagedestroy($resized);
        } catch (\Throwable) {
            // Fallback ke file asli yang sudah tersimpan.
        }

        return $stored;
    }

    private static function replacePath(string $absolutePath, $disk): string
    {
        $publicPath = rtrim(str_replace('\\', '/', $disk->path('')), '/');

        return ltrim(str_replace($publicPath, '', str_replace('\\', '/', $absolutePath)), '/');
    }
}
