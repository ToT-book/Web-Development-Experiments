package com.mall.service;

import com.mall.entity.Contract;

import java.util.List;

/**
 * 合同业务接口
 */
public interface ContractService {

    /** 查询全部合同 */
    List<Contract> list();

    /** 根据主键查询合同 */
    Contract getById(Long id);

    /** 新增合同 */
    Contract create(Contract contract);

    /** 修改合同 */
    Contract update(Long id, Contract contract);

    /** 删除合同 */
    void delete(Long id);
}
