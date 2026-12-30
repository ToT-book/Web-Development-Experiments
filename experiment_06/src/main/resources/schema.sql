-- 建表脚本（MyBatis 版）：MyBatis 不自动建表，通过 schema.sql 显式建表

CREATE TABLE IF NOT EXISTS t_shop (
    id      BIGINT       NOT NULL AUTO_INCREMENT COMMENT '主键',
    name    VARCHAR(64)  NOT NULL COMMENT '店铺名称',
    code    VARCHAR(32)  NOT NULL COMMENT '铺位号',
    floor   VARCHAR(16)  NOT NULL COMMENT '楼层',
    area    INT          NOT NULL COMMENT '面积(㎡)',
    rent    INT          NOT NULL COMMENT '月租金(元)',
    status  VARCHAR(16)  NOT NULL COMMENT '经营状态',
    manager VARCHAR(32)  NOT NULL COMMENT '负责人',
    phone   VARCHAR(16)  NOT NULL COMMENT '联系电话',
    img     VARCHAR(255) NULL COMMENT '店铺Logo路径',
    PRIMARY KEY (id),
    UNIQUE KEY uk_code (code)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = '店铺表';

CREATE TABLE IF NOT EXISTS t_contract (
    id           BIGINT       NOT NULL AUTO_INCREMENT COMMENT '主键',
    contract_no  VARCHAR(32)  NOT NULL COMMENT '合同编号',
    shop_name    VARCHAR(64)  NOT NULL COMMENT '店铺名称',
    start_date   VARCHAR(16)  NOT NULL COMMENT '开始日期',
    end_date     VARCHAR(16)  NOT NULL COMMENT '到期日期',
    monthly_rent INT          NOT NULL COMMENT '月租金(元)',
    status       VARCHAR(16)  NOT NULL COMMENT '合同状态',
    file         VARCHAR(255) NULL COMMENT '合同附件路径',
    PRIMARY KEY (id),
    UNIQUE KEY uk_contract_no (contract_no)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = '合同表';

-- 用户表（登录/注册功能），密码存储 BCrypt 哈希，不存明文
CREATE TABLE IF NOT EXISTS t_user (
    id          BIGINT       NOT NULL AUTO_INCREMENT COMMENT '主键',
    username    VARCHAR(50)  NOT NULL COMMENT '登录账号',
    password    VARCHAR(100) NOT NULL COMMENT '密码(BCrypt哈希)',
    nickname    VARCHAR(50)  NULL COMMENT '昵称',
    role        VARCHAR(20)  NOT NULL DEFAULT 'USER' COMMENT '角色:ADMIN/USER',
    status      TINYINT      NOT NULL DEFAULT 1 COMMENT '状态:1启用/0禁用',
    create_time DATETIME     NULL COMMENT '注册时间',
    PRIMARY KEY (id),
    UNIQUE KEY uk_username (username)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = '用户表';
