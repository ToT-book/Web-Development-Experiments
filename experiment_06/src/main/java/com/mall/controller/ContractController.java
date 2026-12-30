package com.mall.controller;

import com.mall.common.Result;
import com.mall.entity.Contract;
import com.mall.service.ContractService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * 合同管理接口
 */
@RestController
@RequestMapping("/api/contracts")
public class ContractController {

    private final ContractService contractService;

    public ContractController(ContractService contractService) {
        this.contractService = contractService;
    }

    /** 查询全部合同 */
    @GetMapping
    public Result<List<Contract>> list() {
        return Result.success(contractService.list());
    }

    /** 查询单个合同 */
    @GetMapping("/{id}")
    public Result<Contract> getById(@PathVariable Long id) {
        return Result.success(contractService.getById(id));
    }

    /** 新增合同 */
    @PostMapping
    public Result<Contract> create(@Valid @RequestBody Contract contract) {
        return Result.success(contractService.create(contract));
    }

    /** 修改合同 */
    @PutMapping("/{id}")
    public Result<Contract> update(@PathVariable Long id, @Valid @RequestBody Contract contract) {
        return Result.success(contractService.update(id, contract));
    }

    /** 删除合同 */
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        contractService.delete(id);
        return Result.success();
    }
}
