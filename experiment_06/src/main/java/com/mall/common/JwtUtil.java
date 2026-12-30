package com.mall.common;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

/**
 * JWT 工具类
 *
 * <p>负责登录令牌的签发与解析。令牌中携带用户 id 与用户名，
 * 服务端无状态保存会话信息，适合前后端分离架构。
 */
@Component
public class JwtUtil {

    /** 签名密钥（长度需不少于 32 字节） */
    private static final String SECRET = "mall-shop-management-jwt-secret-key-2026";

    /** 令牌有效期：24 小时 */
    private static final long EXPIRE_MILLIS = 24 * 60 * 60 * 1000L;

    private final SecretKey key = Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8));

    /** 签发令牌 */
    public String generateToken(Long userId, String username) {
        return Jwts.builder()
                .subject(String.valueOf(userId))
                .claim("username", username)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + EXPIRE_MILLIS))
                .signWith(key)
                .compact();
    }

    /** 解析令牌，解析失败（过期 / 签名不匹配）会抛出异常 */
    public Claims parseToken(String token) {
        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
