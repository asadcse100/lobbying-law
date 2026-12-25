<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
class MediationApplicationDocument extends Model
{
    protected $fillable = [
        'slot', 'title', 'title_bn', 'description', 'description_bn',
        'original_filename', 'storage_path', 'mime_type', 'size_bytes',
        'word_original_filename', 'word_storage_path', 'word_mime_type', 'word_size_bytes',
        'uploaded_by', 'is_active',
    ];
    protected function casts(): array
    {
        return ['size_bytes' => 'integer', 'word_size_bytes' => 'integer', 'is_active' => 'boolean'];
    }
    public function uploader(): BelongsTo { return $this->belongsTo(User::class, 'uploaded_by'); }
}
