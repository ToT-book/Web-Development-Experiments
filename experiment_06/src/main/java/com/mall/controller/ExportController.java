package com.mall.controller;

import com.mall.entity.Contract;
import com.mall.entity.Shop;
import com.mall.service.ContractService;
import com.mall.service.ShopService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.nio.charset.StandardCharsets;
import java.util.List;

/**
 * 数据导出接口（拓展功能）
 *
 * <p>将店铺 / 合同数据导出为 CSV 文件，方便用 Excel 打开查看。
 * 内容开头写入 UTF-8 BOM，避免 Excel 打开中文乱码。
 */
@RestController
@RequestMapping("/api/export")
public class ExportController {

    private final ShopService shopService;
    private final ContractService contractService;

    public ExportController(ShopService shopService, ContractService contractService) {
        this.shopService = shopService;
        this.contractService = contractService;
    }

    /** 导出全部店铺为 CSV */
    @GetMapping("/shops")
    public ResponseEntity<byte[]> exportShops() {
        // 复用分页查询取全部数据（条件为空，size 取足够大）
        List<Shop> list = shopService.pageQuery(1, 10000, null, null, null).getList();

        StringBuilder sb = new StringBuilder();
        sb.append('\uFEFF'); // UTF-8 BOM
        sb.append("店铺名称,铺位号,楼层,面积(㎡),月租金(元),经营状态,负责人,联系电话\n");
        for (Shop s : list) {
            sb.append(csv(s.getName())).append(',')
                    .append(csv(s.getCode())).append(',')
                    .append(csv(s.getFloor())).append(',')
                    .append(s.getArea() == null ? "" : s.getArea()).append(',')
                    .append(s.getRent() == null ? "" : s.getRent()).append(',')
                    .append(csv(s.getStatus())).append(',')
                    .append(csv(s.getManager())).append(',')
                    .append(csv(s.getPhone())).append('\n');
        }
        return csvResponse(sb.toString(), "shops.csv");
    }

    /** 导出全部合同为 CSV */
    @GetMapping("/contracts")
    public ResponseEntity<byte[]> exportContracts() {
        List<Contract> list = contractService.list();

        StringBuilder sb = new StringBuilder();
        sb.append('\uFEFF'); // UTF-8 BOM
        sb.append("合同编号,店铺名称,开始日期,到期日期,月租金(元),合同状态\n");
        for (Contract c : list) {
            sb.append(csv(c.getContractNo())).append(',')
                    .append(csv(c.getShopName())).append(',')
                    .append(csv(c.getStartDate())).append(',')
                    .append(csv(c.getEndDate())).append(',')
                    .append(c.getMonthlyRent() == null ? "" : c.getMonthlyRent()).append(',')
                    .append(csv(c.getStatus())).append('\n');
        }
        return csvResponse(sb.toString(), "contracts.csv");
    }

    /** CSV 字段转义：含逗号 / 引号 / 换行时用双引号包裹 */
    private String csv(String value) {
        if (value == null) {
            return "";
        }
        if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }

    /** 构造 CSV 下载响应 */
    private ResponseEntity<byte[]> csvResponse(String content, String filename) {
        byte[] bytes = content.getBytes(StandardCharsets.UTF_8);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.parseMediaType("text/csv;charset=UTF-8"))
                .body(bytes);
    }
}
