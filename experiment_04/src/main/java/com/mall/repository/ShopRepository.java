package com.mall.repository;

import com.mall.entity.Shop;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

/**
 * 店铺数据访问层（Repository）
 *
 * <p>继承 JpaRepository 即可获得基础的增删改查、分页排序能力；
 * 继承 JpaSpecificationExecutor 支持动态条件查询（配合 Specification 使用）；
 * 自定义统计方法通过方法命名规则或 @Query 注解实现。
 */
@Repository
public interface ShopRepository extends JpaRepository<Shop, Long>, JpaSpecificationExecutor<Shop> {

    /** 按经营状态统计店铺数量（Spring Data 根据方法名自动生成 SQL） */
    long countByStatus(String status);

    /** 按楼层统计店铺数量 */
    long countByFloor(String floor);

    /** 统计所有店铺月租金总和（使用 JPQL 聚合查询） */
    @Query("select coalesce(sum(s.rent), 0) from Shop s")
    long sumRent();

    /** 判断铺位号是否已存在（用于唯一性校验） */
    boolean existsByCode(String code);
}
