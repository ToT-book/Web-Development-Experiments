package com.mall.repository;

import com.mall.entity.Contract;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * 合同数据访问层（Repository）
 *
 * <p>继承 JpaRepository 即可获得增删改查与排序能力。
 */
@Repository
public interface ContractRepository extends JpaRepository<Contract, Long> {

    /** 判断合同编号是否已存在（用于唯一性校验） */
    boolean existsByContractNo(String contractNo);
}
