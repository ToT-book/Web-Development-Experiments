package com.mall.mapper;

import com.mall.entity.Shop;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * 店铺数据访问接口（MyBatis「接口方式」开发）
 *
 * <p>只定义接口方法，SQL 语句统一写在对应的 XML 映射文件 ShopMapper.xml 中，
 * 由 MyBatis 在运行时动态绑定实现。这种方式将 SQL 与 Java 代码分离，便于维护。
 */
public interface ShopMapper {

    /** 分页 + 条件查询（名称/铺位号模糊、状态精确，配合 LIMIT 分页） */
    List<Shop> selectPage(@Param("name") String name,
                          @Param("code") String code,
                          @Param("status") String status,
                          @Param("offset") int offset,
                          @Param("size") int size);

    /** 与分页同条件的总数统计（用于计算总页数） */
    long count(@Param("name") String name,
               @Param("code") String code,
               @Param("status") String status);

    /** 根据主键查询 */
    Shop selectById(Long id);

    /** 新增（自动回填自增主键） */
    int insert(Shop shop);

    /** 修改（动态更新非空字段） */
    int update(Shop shop);

    /** 删除单条 */
    int deleteById(Long id);

    /** 批量删除（演示 <foreach> 动态 SQL） */
    int deleteByIds(@Param("ids") List<Long> ids);

    /** 按经营状态统计数量 */
    long countByStatus(String status);

    /** 按楼层统计数量 */
    long countByFloor(String floor);

    /** 月租金总和 */
    long sumRent();

    /** 店铺总数 */
    long countTotal();

    /** 铺位号数量（用于唯一性校验） */
    int countByCode(String code);
}
