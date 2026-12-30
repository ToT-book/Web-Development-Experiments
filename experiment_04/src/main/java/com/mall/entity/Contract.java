package com.mall.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

/**
 * 合同实体类
 *
 * <p>映射数据库表 t_contract，用于合同管理模块的数据存储。
 */
@Entity
@Table(name = "t_contract")
public class Contract {

    /** 主键，自增 */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** 合同编号，如 HT-2026-001 */
    @NotBlank(message = "合同编号不能为空")
    @Column(nullable = false, length = 32)
    private String contractNo;

    /** 店铺名称 */
    @NotBlank(message = "店铺名称不能为空")
    @Column(nullable = false, length = 64)
    private String shopName;

    /** 开始日期（字符串形式，如 2026-01-01） */
    @NotBlank(message = "开始日期不能为空")
    @Column(nullable = false, length = 16)
    private String startDate;

    /** 到期日期 */
    @NotBlank(message = "到期日期不能为空")
    @Column(nullable = false, length = 16)
    private String endDate;

    /** 月租金（元） */
    @NotNull(message = "月租金不能为空")
    @Min(value = 0, message = "月租金不能为负数")
    @Column(nullable = false)
    private Integer monthlyRent;

    /** 合同状态：履行中 / 即将到期 / 已到期 / 已终止 */
    @NotBlank(message = "合同状态不能为空")
    @Column(nullable = false, length = 16)
    private String status;

    /** 合同附件文件访问路径（用于演示文件上传/下载） */
    @Column(length = 255)
    private String file;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getContractNo() {
        return contractNo;
    }

    public void setContractNo(String contractNo) {
        this.contractNo = contractNo;
    }

    public String getShopName() {
        return shopName;
    }

    public void setShopName(String shopName) {
        this.shopName = shopName;
    }

    public String getStartDate() {
        return startDate;
    }

    public void setStartDate(String startDate) {
        this.startDate = startDate;
    }

    public String getEndDate() {
        return endDate;
    }

    public void setEndDate(String endDate) {
        this.endDate = endDate;
    }

    public Integer getMonthlyRent() {
        return monthlyRent;
    }

    public void setMonthlyRent(Integer monthlyRent) {
        this.monthlyRent = monthlyRent;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getFile() {
        return file;
    }

    public void setFile(String file) {
        this.file = file;
    }
}
