package com.mall.config;

import com.mall.entity.Contract;
import com.mall.entity.Shop;
import com.mall.entity.User;
import com.mall.repository.ContractRepository;
import com.mall.repository.ShopRepository;
import com.mall.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * 数据初始化器
 *
 * <p>实现 {@link CommandLineRunner}，应用启动完成后执行；
 * 若用户/店铺/合同表为空，则插入演示用的种子数据（幂等：有数据则跳过）。
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final ShopRepository shopRepository;
    private final ContractRepository contractRepository;
    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    public DataInitializer(ShopRepository shopRepository,
                           ContractRepository contractRepository,
                           UserRepository userRepository,
                           BCryptPasswordEncoder passwordEncoder) {
        this.shopRepository = shopRepository;
        this.contractRepository = contractRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        initUsers();
        initShops();
        initContracts();
    }

    /** 初始化默认管理员账号：admin / 123456（密码以 BCrypt 哈希存储） */
    private void initUsers() {
        if (userRepository.count() > 0) {
            return;
        }
        User admin = new User();
        admin.setUsername("admin");
        admin.setPassword(passwordEncoder.encode("123456"));
        admin.setNickname("系统管理员");
        admin.setRole("ADMIN");
        admin.setStatus(1);
        admin.setCreateTime(LocalDateTime.now());
        userRepository.save(admin);
        log.info("默认账号初始化完成：admin / 123456");
    }

    private void initShops() {
        if (shopRepository.count() > 0) {
            return;
        }
        List<Shop> shops = new ArrayList<>();
        shops.add(buildShop("星巴克咖啡", "1F-012", "1F", 120, 35000, "营业中", "王芳", "13800001111"));
        shops.add(buildShop("优衣库", "1F-015", "1F", 450, 88000, "营业中", "李强", "13800002222"));
        shops.add(buildShop("海底捞火锅", "2F-108", "2F", 600, 120000, "营业中", "张伟", "13800003333"));
        shops.add(buildShop("周大福珠宝", "2F-110", "2F", 80, 26000, "装修中", "刘敏", "13800004444"));
        shops.add(buildShop("无印良品", "3F-021", "3F", 320, 62000, "营业中", "陈静", "13800005555"));
        shops.add(buildShop("小米之家", "3F-030", "3F", 150, 30000, "装修中", "赵磊", "13800006666"));
        shops.add(buildShop("盒马鲜生", "B1-001", "B1", 800, 95000, "营业中", "孙涛", "13800007777"));
        shops.add(buildShop("指尖美甲", "B1-005", "B1", 60, 12000, "空置", "周雪", "13800008888"));
        shops.add(buildShop("万达影城", "3F-045", "3F", 1200, 150000, "已退租", "吴昊", "13800009999"));
        shopRepository.saveAll(shops);
        log.info("店铺种子数据初始化完成，共 {} 条", shops.size());
    }

    private void initContracts() {
        if (contractRepository.count() > 0) {
            return;
        }
        List<Contract> contracts = new ArrayList<>();
        contracts.add(buildContract("HT-2026-001", "星巴克咖啡", "2026-01-01", "2028-12-31", 35000, "履行中"));
        contracts.add(buildContract("HT-2025-088", "优衣库", "2025-06-01", "2027-05-31", 88000, "履行中"));
        contracts.add(buildContract("HT-2026-015", "海底捞火锅", "2026-03-01", "2029-02-28", 120000, "履行中"));
        contracts.add(buildContract("HT-2024-056", "周大福珠宝", "2024-09-01", "2026-08-31", 26000, "即将到期"));
        contracts.add(buildContract("HT-2023-120", "万达影城", "2023-03-01", "2026-02-28", 150000, "已到期"));
        contracts.add(buildContract("HT-2022-033", "指尖美甲", "2022-05-01", "2025-04-30", 12000, "已终止"));
        contractRepository.saveAll(contracts);
        log.info("合同种子数据初始化完成，共 {} 条", contracts.size());
    }

    private Shop buildShop(String name, String code, String floor, int area, int rent,
                           String status, String manager, String phone) {
        Shop shop = new Shop();
        shop.setName(name);
        shop.setCode(code);
        shop.setFloor(floor);
        shop.setArea(area);
        shop.setRent(rent);
        shop.setStatus(status);
        shop.setManager(manager);
        shop.setPhone(phone);
        return shop;
    }

    private Contract buildContract(String contractNo, String shopName, String startDate,
                                   String endDate, int monthlyRent, String status) {
        Contract contract = new Contract();
        contract.setContractNo(contractNo);
        contract.setShopName(shopName);
        contract.setStartDate(startDate);
        contract.setEndDate(endDate);
        contract.setMonthlyRent(monthlyRent);
        contract.setStatus(status);
        return contract;
    }
}
