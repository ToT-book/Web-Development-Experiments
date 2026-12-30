package com.mall.dto;

/**
 * 登录成功返回结果
 *
 * <p>包含 JWT 令牌与当前用户信息，前端保存令牌后即可访问受保护接口。
 */
public class LoginVO {

    /** JWT 令牌 */
    private String token;

    /** 当前登录用户 */
    private UserVO user;

    public LoginVO() {
    }

    public LoginVO(String token, UserVO user) {
        this.token = token;
        this.user = user;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public UserVO getUser() {
        return user;
    }

    public void setUser(UserVO user) {
        this.user = user;
    }
}
