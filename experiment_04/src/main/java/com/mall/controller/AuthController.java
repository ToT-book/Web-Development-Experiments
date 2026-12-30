package com.mall.controller;

import com.mall.common.BusinessException;
import com.mall.common.JwtUtil;
import com.mall.common.Result;
import com.mall.dto.LoginRequest;
import com.mall.dto.LoginVO;
import com.mall.dto.RegisterRequest;
import com.mall.dto.UserVO;
import com.mall.entity.User;
import com.mall.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;

/**
 * 登录/注册接口
 *
 * <p>提供注册、登录、获取当前用户与退出登录四个接口。
 * 密码使用 BCrypt 哈希存储，登录成功后签发 JWT 令牌，
 * 后续请求由 {@code AuthInterceptor} 统一校验令牌。
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthController(UserRepository userRepository,
                          BCryptPasswordEncoder passwordEncoder,
                          JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    /** 注册：用户名查重 → 密码 BCrypt 加密 → 入库 */
    @PostMapping("/register")
    public Result<UserVO> register(@Valid @RequestBody RegisterRequest req) {
        String username = req.getUsername().trim();
        if (userRepository.existsByUsername(username)) {
            throw new BusinessException(Result.PARAM_ERROR_CODE, "用户名已存在");
        }

        User user = new User();
        user.setUsername(username);
        user.setPassword(passwordEncoder.encode(req.getPassword()));
        user.setNickname(StringUtils.hasText(req.getNickname()) ? req.getNickname().trim() : username);
        user.setRole("USER");
        user.setStatus(1);
        user.setCreateTime(LocalDateTime.now());
        userRepository.save(user);

        return Result.success(toVO(user));
    }

    /** 登录：校验用户名与密码 → 签发 JWT 令牌 */
    @PostMapping("/login")
    public Result<LoginVO> login(@Valid @RequestBody LoginRequest req) {
        User user = userRepository.findByUsername(req.getUsername().trim())
                .orElseThrow(() -> new BusinessException(Result.PARAM_ERROR_CODE, "用户名或密码错误"));

        if (!passwordEncoder.matches(req.getPassword(), user.getPassword())) {
            throw new BusinessException(Result.PARAM_ERROR_CODE, "用户名或密码错误");
        }
        if (user.getStatus() != null && user.getStatus() == 0) {
            throw new BusinessException(Result.PARAM_ERROR_CODE, "账号已被禁用");
        }

        String token = jwtUtil.generateToken(user.getId(), user.getUsername());
        return Result.success(new LoginVO(token, toVO(user)));
    }

    /** 获取当前登录用户（需携带有效令牌） */
    @GetMapping("/me")
    public Result<UserVO> me(HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        if (userId == null) {
            throw new BusinessException(Result.UNAUTHORIZED_CODE, "未登录");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(Result.UNAUTHORIZED_CODE, "用户不存在"));
        return Result.success(toVO(user));
    }

    /** 退出登录：前端清除本地令牌即可，此处仅返回成功 */
    @PostMapping("/logout")
    public Result<Void> logout() {
        return Result.success();
    }

    /** 转换为视图对象，过滤密码字段 */
    private UserVO toVO(User user) {
        UserVO vo = new UserVO();
        vo.setId(user.getId());
        vo.setUsername(user.getUsername());
        vo.setNickname(user.getNickname());
        vo.setRole(user.getRole());
        return vo;
    }
}
