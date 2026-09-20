package com.zenstore.dto;

import com.zenstore.entity.Document;
import com.zenstore.storage.CloudinaryStorageService.OpenedAsset;

public record DownloadResult(Document document, OpenedAsset asset) {
}
