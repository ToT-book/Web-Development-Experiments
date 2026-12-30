package com.mall.mapper;

import com.mall.entity.User;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

/**
 * 用户数据访问层（MyBatis 注解方式）
 *
 * <p>本实验店铺模块使用「接口方式」（ShopMapper + XML 映射文件），
 * 此处用户模块改用「注解方式」：SQL 直接写在注解中，无需映射文件，
 * 两种开发方式在同一项目中形成对比。
 */
public interface UserMapper {

    /** 根据用户名查询用户（用于登录校验与注册查重） */
    @Select("SELECT * FROM t_user WHERE username = #{username}")
    User selectByUsername(@Param("username") String username);

    /** 根据主键查询用户 */
    @Select("SELECT * FROM t_user WHERE id = #{id}")
    User selectById(@Param("id") Long id);

    /** 统计用户总数（用于判断是否需要初始化默认账号） */
    @Select("SELECT COUNT(*) FROM t_user")
    long countAll();

    /** 新增用户（useGeneratedKeys 回填自增主键） */
    @Insert("INSERT INTO t_user (username, password, nickname, role, status, create_time) "
            + "VALUES (#{username}, #{password}, #{nickname}, #{role}, #{status}, #{createTime})")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(User user);
}
