package com.mall.service.impl;

import com.mall.common.BusinessException;
import com.mall.common.PageResult;
import com.mall.common.Result;
import com.mall.dto.StatsVO;
import com.mall.entity.Shop;
import com.mall.mapper.ShopMapper;
import com.mall.service.ShopService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/**
 * 店铺业务实现类
 *
 * <p>使用 @Service 声明为 Spring 管理的 Bean，通过构造器注入 {@link ShopMapper}（依赖注入）；
 * 使用 @Transactional 保证写操作的数据库事务（由 MyBatis 的 DataSourceTransactionManager 管理）。
 */
@Service
public class ShopServiceImpl implements ShopService {

    private final ShopMapper shopMapper;

    /** 楼层选项（与前端保持一致） */
    private static final List<String> FLOORS = Arrays.asList("1F", "2F", "3F", "B1");
    /** 经营状态选项（与前端保持一致） */
    private static final List<String> STATUSES = Arrays.asList("营业中", "空置", "装修中", "已退租");

    public ShopServiceImpl(ShopMapper shopMapper) {
        this.shopMapper = shopMapper;
    }

    @Override
    public PageResult<Shop> pageQuery(int page, int size, String name, String code, String status) {
        page = Math.max(page, 1);
        size = Math.max(size, 1);
        int offset = (page - 1) * size;
        List<Shop> list = shopMapper.selectPage(name, code, status, offset, size);
        long total = shopMapper.count(name, code, status);
        return new PageResult<>(list, total, page, size);
    }

    @Override
    public Shop getById(Long id) {
        Shop shop = shopMapper.selectById(id);
        if (shop == null) {
            throw new BusinessException(Result.NOT_FOUND_CODE, "店铺不存在，id=" + id);
        }
        return shop;
    }

    @Override
    @Transactional
    public Shop create(Shop shop) {
        // 铺位号唯一性校验
        if (shopMapper.countByCode(shop.getCode()) > 0) {
            throw new BusinessException("铺位号已存在：" + shop.getCode());
        }
        shop.setId(null);
        shopMapper.insert(shop);
        return shopMapper.selectById(shop.getId());
    }

    @Override
    @Transactional
    public Shop update(Long id, Shop shop) {
        Shop existing = getById(id);
        // 铺位号唯一性校验（排除自身）
        if (!existing.getCode().equals(shop.getCode()) && shopMapper.countByCode(shop.getCode()) > 0) {
            throw new BusinessException("铺位号已存在：" + shop.getCode());
        }
        shop.setId(id);
        shopMapper.update(shop);
        return shopMapper.selectById(id);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        getById(id);
        shopMapper.deleteById(id);
    }

    @Override
    @Transactional
    public void deleteBatch(List<Long> ids) {
        if (ids == null || ids.isEmpty()) {
            throw new BusinessException(Result.PARAM_ERROR_CODE, "请选择要删除的店铺");
        }
        shopMapper.deleteByIds(ids);
    }

    @Override
    public StatsVO getStats() {
        StatsVO vo = new StatsVO();

        // 1. 看板统计
        List<StatsVO.OverviewItem> overview = new ArrayList<>();
        overview.add(new StatsVO.OverviewItem("营业中店铺", shopMapper.countByStatus("营业中")));
        overview.add(new StatsVO.OverviewItem("空置铺位", shopMapper.countByStatus("空置")));
        overview.add(new StatsVO.OverviewItem("装修中店铺", shopMapper.countByStatus("装修中")));
        overview.add(new StatsVO.OverviewItem("月租金总收入（元）", shopMapper.sumRent()));
        vo.setOverview(overview);

        long total = shopMapper.countTotal();

        // 2. 楼层分布
        List<StatsVO.DistItem> floors = new ArrayList<>();
        for (String floor : FLOORS) {
            long count = shopMapper.countByFloor(floor);
            floors.add(new StatsVO.DistItem(floor, count, calcPercent(count, total)));
        }
        vo.setFloorDistribution(floors);

        // 3. 经营状态占比
        List<StatsVO.DistItem> statuses = new ArrayList<>();
        for (String status : STATUSES) {
            long count = shopMapper.countByStatus(status);
            statuses.add(new StatsVO.DistItem(status, count, calcPercent(count, total)));
        }
        vo.setStatusDistribution(statuses);

        return vo;
    }

    /** 计算百分比（四舍五入） */
    private int calcPercent(long count, long total) {
        return total == 0 ? 0 : (int) Math.round(count * 100.0 / total);
    }
}
