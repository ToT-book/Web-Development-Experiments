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
import jakarta.validation.constraints.Pattern;

/**
 * 店铺实体类
 *
 * <p>通过 JPA 注解将普通 Java 对象映射为数据库表 t_shop，
 * 字段上的 jakarta.validation 注解用于接口入参校验（配合 @Valid 使用）。
 */
@Entity
@Table(name = "t_shop")
public class Shop {

    /** 主键，自增 */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** 店铺名称 */
    @NotBlank(message = "店铺名称不能为空")
    @Column(nullable = false, length = 64)
    private String name;

    /** 铺位号，如 1F-012 */
    @NotBlank(message = "铺位号不能为空")
    @Column(nullable = false, length = 32)
    private String code;

    /** 楼层，如 1F / 2F / 3F / B1 */
    @NotBlank(message = "楼层不能为空")
    @Column(nullable = false, length = 16)
    private String floor;

    /** 面积（㎡） */
    @NotNull(message = "面积不能为空")
    @Min(value = 0, message = "面积不能为负数")
    @Column(nullable = false)
    private Integer area;

    /** 月租金（元） */
    @NotNull(message = "月租金不能为空")
    @Min(value = 0, message = "月租金不能为负数")
    @Column(nullable = false)
    private Integer rent;

    /** 经营状态：营业中 / 空置 / 装修中 / 已退租 */
    @NotBlank(message = "经营状态不能为空")
    @Column(nullable = false, length = 16)
    private String status;

    /** 负责人 */
    @NotBlank(message = "负责人不能为空")
    @Column(nullable = false, length = 32)
    private String manager;

    /** 联系电话 */
    @NotBlank(message = "联系电话不能为空")
    @Pattern(regexp = "^1[3-9]\\d{9}$", message = "手机号格式不正确")
    @Column(nullable = false, length = 16)
    private String phone;

    /** 店铺 Logo 图片访问路径（文件上传后保存的相对路径） */
    @Column(length = 255)
    private String img;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getFloor() {
        return floor;
    }

    public void setFloor(String floor) {
        this.floor = floor;
    }

    public Integer getArea() {
        return area;
    }

    public void setArea(Integer area) {
        this.area = area;
    }

    public Integer getRent() {
        return rent;
    }

    public void setRent(Integer rent) {
        this.rent = rent;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getManager() {
        return manager;
    }

    public void setManager(String manager) {
        this.manager = manager;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getImg() {
        return img;
    }

    public void setImg(String img) {
        this.img = img;
    }
}
