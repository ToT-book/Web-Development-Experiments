package com.mall;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * 商场店铺管理系统 —— 后端启动类
 *
 * <p>@SpringBootApplication 是一个组合注解，等价于：
 * <ul>
 *   <li>@SpringBootConfiguration：标记为配置类</li>
 *   <li>@EnableAutoConfiguration：开启 Spring Boot 自动配置</li>
 *   <li>@ComponentScan：扫描当前包及其子包下的组件（Controller/Service/Repository/Aspect 等）</li>
 * </ul>
 *
 * @author experiment_04
 */
@SpringBootApplication
public class MallApplication {

    public static void main(String[] args) {
        SpringApplication.run(MallApplication.class, args);
    }
}
