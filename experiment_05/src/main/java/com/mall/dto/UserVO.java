package com.mall.dto;

/**
 * 用户视图对象
 *
 * <p>用于向前端返回用户信息，刻意不包含密码字段。
 */
public class UserVO {

    private Long id;
    private String username;
    private String nickname;
    private String role;

    public UserVO() {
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
}
