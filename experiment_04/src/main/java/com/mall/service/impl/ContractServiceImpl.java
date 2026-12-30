package com.mall.service.impl;

import com.mall.common.BusinessException;
import com.mall.common.Result;
import com.mall.entity.Contract;
import com.mall.repository.ContractRepository;
import com.mall.service.ContractService;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * 合同业务实现类
 */
@Service
public class ContractServiceImpl implements ContractService {

    private final ContractRepository contractRepository;

    public ContractServiceImpl(ContractRepository contractRepository) {
        this.contractRepository = contractRepository;
    }

    @Override
    public List<Contract> list() {
        return contractRepository.findAll(Sort.by(Sort.Direction.ASC, "id"));
    }

    @Override
    public Contract getById(Long id) {
        return contractRepository.findById(id)
                .orElseThrow(() -> new BusinessException(Result.NOT_FOUND_CODE, "合同不存在，id=" + id));
    }

    @Override
    @Transactional
    public Contract create(Contract contract) {
        if (contractRepository.existsByContractNo(contract.getContractNo())) {
            throw new BusinessException("合同编号已存在：" + contract.getContractNo());
        }
        contract.setId(null);
        return contractRepository.save(contract);
    }

    @Override
    @Transactional
    public Contract update(Long id, Contract contract) {
        Contract existing = getById(id);
        if (!existing.getContractNo().equals(contract.getContractNo())
                && contractRepository.existsByContractNo(contract.getContractNo())) {
            throw new BusinessException("合同编号已存在：" + contract.getContractNo());
        }
        contract.setId(id);
        return contractRepository.save(contract);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Contract existing = getById(id);
        contractRepository.delete(existing);
    }
}
