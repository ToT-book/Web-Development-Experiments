package com.mall.service.impl;

import com.mall.common.BusinessException;
import com.mall.common.Result;
import com.mall.service.FileService;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

/**
 * 文件存储服务实现类
 *
 * <p>文件保存在本地磁盘（配置项 mall.upload-dir），
 * 通过 UUID 生成唯一文件名，避免重名覆盖与路径穿越问题。
 */
@Service
public class FileServiceImpl implements FileService {

    @Value("${mall.upload-dir}")
    private String uploadDir;

    @Value("${mall.upload-prefix}")
    private String uploadPrefix;

    /** 上传根目录（绝对路径） */
    private Path root;

    /** 初始化：解析并创建上传目录 */
    @PostConstruct
    public void init() {
        try {
            this.root = Paths.get(uploadDir).toAbsolutePath().normalize();
            Files.createDirectories(this.root);
        } catch (IOException e) {
            throw new IllegalStateException("无法创建上传目录：" + uploadDir, e);
        }
    }

    @Override
    public String store(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException(Result.PARAM_ERROR_CODE, "上传文件不能为空");
        }

        // 清理原始文件名，去掉可能的路径信息
        String original = StringUtils.cleanPath(
                file.getOriginalFilename() == null ? "" : file.getOriginalFilename());
        String ext = StringUtils.getFilenameExtension(original);
        // 使用 UUID 生成唯一文件名，保留原始扩展名
        String filename = UUID.randomUUID().toString().replace("-", "")
                + (StringUtils.hasText(ext) ? "." + ext.toLowerCase() : "");

        try (InputStream inputStream = file.getInputStream()) {
            Path target = root.resolve(filename).normalize();
            // 防止路径穿越攻击
            if (!target.startsWith(root)) {
                throw new BusinessException("非法的文件名");
            }
            Files.copy(inputStream, target, StandardCopyOption.REPLACE_EXISTING);
            return uploadPrefix + "/" + filename;
        } catch (IOException e) {
            throw new BusinessException("文件上传失败：" + e.getMessage());
        }
    }

    @Override
    public Resource loadAsResource(String filename) {
        try {
            Path file = root.resolve(filename).normalize();
            // 防止路径穿越攻击
            if (!file.startsWith(root)) {
                throw new BusinessException("非法的文件名");
            }
            Resource resource = new UrlResource(file.toUri());
            if (resource.exists() && resource.isReadable()) {
                return resource;
            }
            throw new BusinessException(Result.NOT_FOUND_CODE, "文件不存在：" + filename);
        } catch (MalformedURLException e) {
            throw new BusinessException("文件读取失败：" + filename);
        }
    }
}
