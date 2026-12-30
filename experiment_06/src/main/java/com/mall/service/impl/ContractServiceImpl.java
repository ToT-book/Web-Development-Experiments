package com.mall.service.impl;

import com.mall.common.BusinessException;
import com.mall.common.Result;
import com.mall.entity.Contract;
import com.mall.mapper.ContractMapper;
import com.mall.service.ContractService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * 合同业务实现类
 */
@Service
public class ContractServiceImpl implements ContractService {

    private final ContractMapper contractMapper;

    public ContractServiceImpl(ContractMapper contractMapper) {
        this.contractMapper = contractMapper;
    }

    @Override
    public List<Contract> list() {
        return contractMapper.selectAll();
    }

    @Override
    public Contract getById(Long id) {
        Contract contract = contractMapper.selectById(id);
        if (contract == null) {
            throw new BusinessException(Result.NOT_FOUND_CODE, "合同不存在，id=" + id);
        }
        return contract;
    }

    @Override
    @Transactional
    public Contract create(Contract contract) {
        // 合同编号唯一性校验
        if (contractMapper.countByContractNo(contract.getContractNo()) > 0) {
            throw new BusinessException("合同编号已存在：" + contract.getContractNo());
        }
        contract.setId(null);
        contractMapper.insert(contract);
        return contractMapper.selectById(contract.getId());
    }

    @Override
    @Transactional
    public Contract update(Long id, Contract contract) {
        Contract existing = getById(id);
        // 合同编号唯一性校验（排除自身）
        if (!existing.getContractNo().equals(contract.getContractNo())
                && contractMapper.countByContractNo(contract.getContractNo()) > 0) {
            throw new BusinessException("合同编号已存在：" + contract.getContractNo());
        }
        contract.setId(id);
        contractMapper.update(contract);
        return contractMapper.selectById(id);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        getById(id);
        contractMapper.deleteById(id);
    }
}
