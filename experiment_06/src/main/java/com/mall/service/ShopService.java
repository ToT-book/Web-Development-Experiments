package com.mall.service;

import com.mall.common.PageResult;
import com.mall.dto.StatsVO;
import com.mall.entity.Shop;

import java.util.List;

/**
 * 店铺业务接口
 *
 * <p>面向接口编程，Controller 只依赖该接口（依赖注入），
 * 具体实现由 {@code ShopServiceImpl} 提供。
 */
public interface ShopService {

    /** 分页 + 条件查询店铺 */
    PageResult<Shop> pageQuery(int page, int size, String name, String code, String status);

    /** 根据主键查询店铺 */
    Shop getById(Long id);

    /** 新增店铺 */
    Shop create(Shop shop);

    /** 修改店铺 */
    Shop update(Long id, Shop shop);

    /** 删除店铺 */
    void delete(Long id);

    /** 批量删除店铺（拓展功能） */
    void deleteBatch(List<Long> ids);

    /** 获取数据统计（看板 / 楼层分布 / 状态占比） */
    StatsVO getStats();
}
