package com.mall.controller;

import com.mall.common.PageResult;
import com.mall.common.Result;
import com.mall.entity.Shop;
import com.mall.service.ShopService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * 店铺管理接口
 *
 * <p>使用 @RestController 声明 REST 接口，构造器注入 Service。
 */
@RestController
@RequestMapping("/api/shops")
public class ShopController {

    private final ShopService shopService;

    public ShopController(ShopService shopService) {
        this.shopService = shopService;
    }

    /** 分页 + 条件查询店铺 */
    @GetMapping
    public Result<PageResult<Shop>> page(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "5") int size,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String code,
            @RequestParam(required = false) String status) {
        return Result.success(shopService.pageQuery(page, size, name, code, status));
    }

    /** 查询单个店铺 */
    @GetMapping("/{id}")
    public Result<Shop> getById(@PathVariable Long id) {
        return Result.success(shopService.getById(id));
    }

    /** 新增店铺 */
    @PostMapping
    public Result<Shop> create(@Valid @RequestBody Shop shop) {
        return Result.success(shopService.create(shop));
    }

    /** 修改店铺 */
    @PutMapping("/{id}")
    public Result<Shop> update(@PathVariable Long id, @Valid @RequestBody Shop shop) {
        return Result.success(shopService.update(id, shop));
    }

    /** 删除店铺 */
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        shopService.delete(id);
        return Result.success();
    }

    /** 批量删除店铺（拓展功能，演示 <foreach> 动态 SQL） */
    @PostMapping("/batch-delete")
    public Result<Void> deleteBatch(@RequestBody List<Long> ids) {
        shopService.deleteBatch(ids);
        return Result.success();
    }
}
