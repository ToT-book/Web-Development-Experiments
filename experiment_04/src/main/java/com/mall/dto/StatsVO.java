package com.mall.dto;

import java.util.List;

/**
 * 数据统计结果 VO（View Object）
 *
 * <p>聚合了前端数据统计页所需的全部数据：
 * 看板统计、楼层分布、经营状态占比。
 */
public class StatsVO {

    /** 看板统计（统计卡片） */
    private List<OverviewItem> overview;
    /** 楼层分布 */
    private List<DistItem> floorDistribution;
    /** 经营状态占比 */
    private List<DistItem> statusDistribution;

    public List<OverviewItem> getOverview() {
        return overview;
    }

    public void setOverview(List<OverviewItem> overview) {
        this.overview = overview;
    }

    public List<DistItem> getFloorDistribution() {
        return floorDistribution;
    }

    public void setFloorDistribution(List<DistItem> floorDistribution) {
        this.floorDistribution = floorDistribution;
    }

    public List<DistItem> getStatusDistribution() {
        return statusDistribution;
    }

    public void setStatusDistribution(List<DistItem> statusDistribution) {
        this.statusDistribution = statusDistribution;
    }

    /** 看板统计单项：名称 + 数值 */
    public static class OverviewItem {
        private String label;
        private long value;

        public OverviewItem() {
        }

        public OverviewItem(String label, long value) {
            this.label = label;
            this.value = value;
        }

        public String getLabel() {
            return label;
        }

        public void setLabel(String label) {
            this.label = label;
        }

        public long getValue() {
            return value;
        }

        public void setValue(long value) {
            this.value = value;
        }
    }

    /** 分布统计单项：名称 + 数量 + 百分比 */
    public static class DistItem {
        private String name;
        private long count;
        private int percent;

        public DistItem() {
        }

        public DistItem(String name, long count, int percent) {
            this.name = name;
            this.count = count;
            this.percent = percent;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public long getCount() {
            return count;
        }

        public void setCount(long count) {
            this.count = count;
        }

        public int getPercent() {
            return percent;
        }

        public void setPercent(int percent) {
            this.percent = percent;
        }
    }
}
