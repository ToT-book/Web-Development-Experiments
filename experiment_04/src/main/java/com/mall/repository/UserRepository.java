package com.mall.repository;

import com.mall.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/**
 * 用户数据访问层（Spring Data JPA）
 *
 * <p>继承 {@link JpaRepository} 即可获得常用 CRUD 方法，
 * 方法名查询用于按用户名查找与判断用户名是否已存在。
 */
public interface UserRepository extends JpaRepository<User, Long> {

    /** 根据用户名查询用户 */
    Optional<User> findByUsername(String username);

    /** 判断用户名是否已存在 */
    boolean existsByUsername(String username);
}
