package com.mall.controller;

import com.mall.common.Result;
import com.mall.dto.StatsVO;
import com.mall.service.ShopService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 数据统计接口
 *
 * <p>返回前端数据看板、楼层分布、经营状态占比所需的聚合数据。
 */
@RestController
@RequestMapping("/api/stats")
public class StatsController {

    private final ShopService shopService;

    public StatsController(ShopService shopService) {
        this.shopService = shopService;
    }

    /** 获取数据统计 */
    @GetMapping
    public Result<StatsVO> stats() {
        return Result.success(shopService.getStats());
    }
}
