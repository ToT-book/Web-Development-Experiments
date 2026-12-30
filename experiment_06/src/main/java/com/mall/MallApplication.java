package com.mall;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * 商场店铺管理系统 —— 后端启动类（MyBatis 版）
 *
 * <p>@SpringBootApplication 开启自动配置与组件扫描；
 * @MapperScan 扫描 Mapper 接口所在包，无需为每个接口单独加 @Mapper 注解。
 *
 * @author experiment_05
 */
@SpringBootApplication
@MapperScan("com.mall.mapper")
public class MallApplication {

    public static void main(String[] args) {
        SpringApplication.run(MallApplication.class, args);
    }
}
