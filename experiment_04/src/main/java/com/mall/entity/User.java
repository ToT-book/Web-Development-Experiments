package com.mall.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

/**
 * 系统用户实体（登录/注册功能）
 *
 * <p>对应数据库表 t_user。密码字段存储 BCrypt 哈希值，不存储明文。
 */
@Entity
@Table(name = "t_user")
public class User {

    /** 主键 */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** 登录账号（唯一） */
    @Column(nullable = false, unique = true, length = 50)
    private String username;

    /** 密码（BCrypt 哈希） */
    @Column(nullable = false, length = 100)
    private String password;

    /** 显示昵称 */
    @Column(length = 50)
    private String nickname;

    /** 角色：ADMIN / USER */
    @Column(length = 20)
    private String role = "USER";

    /** 状态：1 启用 / 0 禁用 */
    @Column
    private Integer status = 1;

    /** 注册时间 */
    @Column(name = "create_time")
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
