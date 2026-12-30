package com.mall.service;

import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

/**
 * 文件存储服务接口
 *
 * <p>提供文件上传（保存到本地目录）与文件下载（读取为资源）能力。
 */
public interface FileService {

    /**
     * 保存上传的文件
     *
     * @param file 上传的文件
     * @return 文件对外访问的相对路径（如 /uploads/xxx.png）
     */
    String store(MultipartFile file);

    /**
     * 根据文件名读取文件资源（用于下载）
     *
     * @param filename 文件名
     * @return 文件资源
     */
    Resource loadAsResource(String filename);
}
