package com.mall.mapper;

import com.mall.entity.Contract;
import org.apache.ibatis.annotations.Delete;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.util.List;

/**
 * 合同数据访问接口（MyBatis「注解方式」开发）
 *
 * <p>SQL 语句直接写在方法上的注解中（@Select/@Insert/@Update/@Delete），
 * 动态更新使用 <script> 标签在注解内编写动态 SQL。
 * 与店铺模块的「接口方式 + XML」形成两种开发方式的对比。
 */
public interface ContractMapper {

    @Select("SELECT * FROM t_contract ORDER BY id ASC")
    List<Contract> selectAll();

    @Select("SELECT * FROM t_contract WHERE id = #{id}")
    Contract selectById(Long id);

    @Insert("INSERT INTO t_contract (contract_no, shop_name, start_date, end_date, monthly_rent, status, file) " +
            "VALUES (#{contractNo}, #{shopName}, #{startDate}, #{endDate}, #{monthlyRent}, #{status}, #{file})")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(Contract contract);

    // 注解内通过 <script> 编写动态 SQL：<set> 只更新非空字段
    @Update("<script>" +
            "UPDATE t_contract <set>" +
            "<if test='contractNo != null'>contract_no = #{contractNo},</if>" +
            "<if test='shopName != null'>shop_name = #{shopName},</if>" +
            "<if test='startDate != null'>start_date = #{startDate},</if>" +
            "<if test='endDate != null'>end_date = #{endDate},</if>" +
            "<if test='monthlyRent != null'>monthly_rent = #{monthlyRent},</if>" +
            "<if test='status != null'>status = #{status},</if>" +
            "<if test='file != null'>file = #{file},</if>" +
            "</set> WHERE id = #{id}" +
            "</script>")
    int update(Contract contract);

    @Delete("DELETE FROM t_contract WHERE id = #{id}")
    int deleteById(Long id);

    @Select("SELECT COUNT(*) FROM t_contract WHERE contract_no = #{contractNo}")
    int countByContractNo(String contractNo);
}
