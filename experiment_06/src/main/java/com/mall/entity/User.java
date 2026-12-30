package com.mall.entity;

import java.time.LocalDateTime;

/**
 * 系统用户实体（登录/注册功能）
 *
 * <p>对应数据库表 t_user。密码字段存储 BCrypt 哈希值，不存储明文。
 * MyBatis 开启 map-underscore-to-camel-case 后，create_time 自动映射到 createTime。
 */
public class User {

    /** 主键 */
    private Long id;

    /** 登录账号（唯一） */
    private String username;

    /** 密码（BCrypt 哈希） */
    private String password;

    /** 显示昵称 */
    private String nickname;

    /** 角色：ADMIN / USER */
    private String role;

    /** 状态：1 启用 / 0 禁用 */
    private Integer status;

    /** 注册时间 */
    private LocalDateTime createTime;

    public User() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getNickname() {
        return nickname;
    }

    public void setNickname(String nickname) {
        this.nickname = nickname;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public Integer getStatus() {
        return status;
    }

    public void setStatus(Integer status) {
        this.status = status;
    }

    public LocalDateTime getCreateTime() {
        return createTime;
    }

    public void setCreateTime(LocalDateTime createTime) {
        this.createTime = createTime;
    }
}
