package com.mall.service.impl;

import com.mall.common.BusinessException;
import com.mall.common.PageResult;
import com.mall.common.Result;
import com.mall.dto.StatsVO;
import com.mall.entity.Shop;
import com.mall.repository.ShopRepository;
import com.mall.service.ShopService;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/**
 * 店铺业务实现类
 *
 * <p>使用 {@code @Service} 注解声明为 Spring 容器管理的 Bean；
 * 通过构造器注入 {@link ShopRepository}（依赖注入）；
 * 使用 {@code @Transactional} 保证写操作的数据库事务。
 */
@Service
public class ShopServiceImpl implements ShopService {

    private final ShopRepository shopRepository;

    /** 楼层选项（与前端保持一致） */
    private static final List<String> FLOORS = Arrays.asList("1F", "2F", "3F", "B1");
    /** 经营状态选项（与前端保持一致） */
    private static final List<String> STATUSES = Arrays.asList("营业中", "空置", "装修中", "已退租");

    /** 构造器注入（推荐方式，依赖不可变且便于测试） */
    public ShopServiceImpl(ShopRepository shopRepository) {
        this.shopRepository = shopRepository;
    }

    @Override
    public PageResult<Shop> pageQuery(int page, int size, String name, String code, String status) {
        page = Math.max(page, 1);
        size = Math.max(size, 1);
        Pageable pageable = PageRequest.of(page - 1, size, Sort.by(Sort.Direction.ASC, "id"));
        Page<Shop> result = shopRepository.findAll(buildSpecification(name, code, status), pageable);
        return PageResult.of(result);
    }

    @Override
    public Shop getById(Long id) {
        return shopRepository.findById(id)
                .orElseThrow(() -> new BusinessException(Result.NOT_FOUND_CODE, "店铺不存在，id=" + id));
    }

    @Override
    @Transactional
    public Shop create(Shop shop) {
        // 铺位号唯一性校验
        if (shopRepository.existsByCode(shop.getCode())) {
            throw new BusinessException("铺位号已存在：" + shop.getCode());
        }
        shop.setId(null);
        return shopRepository.save(shop);
    }

    @Override
    @Transactional
    public Shop update(Long id, Shop shop) {
        Shop existing = getById(id);
        // 铺位号唯一性校验（排除自身）
        if (!existing.getCode().equals(shop.getCode()) && shopRepository.existsByCode(shop.getCode())) {
            throw new BusinessException("铺位号已存在：" + shop.getCode());
        }
        shop.setId(id);
        return shopRepository.save(shop);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Shop existing = getById(id);
        shopRepository.delete(existing);
    }

    @Override
    public StatsVO getStats() {
        StatsVO vo = new StatsVO();

        // 1. 看板统计
        List<StatsVO.OverviewItem> overview = new ArrayList<>();
        overview.add(new StatsVO.OverviewItem("营业中店铺", shopRepository.countByStatus("营业中")));
        overview.add(new StatsVO.OverviewItem("空置铺位", shopRepository.countByStatus("空置")));
        overview.add(new StatsVO.OverviewItem("装修中店铺", shopRepository.countByStatus("装修中")));
        overview.add(new StatsVO.OverviewItem("月租金总收入（元）", shopRepository.sumRent()));
        vo.setOverview(overview);

        long total = shopRepository.count();

        // 2. 楼层分布
        List<StatsVO.DistItem> floors = new ArrayList<>();
        for (String floor : FLOORS) {
            long count = shopRepository.countByFloor(floor);
            floors.add(new StatsVO.DistItem(floor, count, calcPercent(count, total)));
        }
        vo.setFloorDistribution(floors);

        // 3. 经营状态占比
        List<StatsVO.DistItem> statuses = new ArrayList<>();
        for (String status : STATUSES) {
            long count = shopRepository.countByStatus(status);
            statuses.add(new StatsVO.DistItem(status, count, calcPercent(count, total)));
        }
        vo.setStatusDistribution(statuses);

        return vo;
    }

    /** 动态构建查询条件（名称/铺位号模糊匹配，状态精确匹配） */
    private Specification<Shop> buildSpecification(String name, String code, String status) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (StringUtils.hasText(name)) {
                predicates.add(cb.like(root.get("name"), "%" + name.trim() + "%"));
            }
            if (StringUtils.hasText(code)) {
                predicates.add(cb.like(root.get("code"), "%" + code.trim() + "%"));
            }
            if (StringUtils.hasText(status)) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    /** 计算百分比（四舍五入） */
    private int calcPercent(long count, long total) {
        return total == 0 ? 0 : (int) Math.round(count * 100.0 / total);
    }
}
