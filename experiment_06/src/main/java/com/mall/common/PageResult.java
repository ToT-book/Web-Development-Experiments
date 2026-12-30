package com.mall.common;

import java.util.List;

/**
 * 分页结果封装类
 *
 * <p>MyBatis 本身不提供分页对象，这里自定义一个通用的分页结果结构，
 * 前端通过 {list, total, page, size} 读取当前页数据与总条数。
 *
 * @param <T> 列表元素类型
 */
public class PageResult<T> {

    private List<T> list;
    private long total;
    private int page;
    private int size;

    public PageResult() {
    }

    public PageResult(List<T> list, long total, int page, int size) {
        this.list = list;
        this.total = total;
        this.page = page;
        this.size = size;
    }

    public List<T> getList() {
        return list;
    }

    public void setList(List<T> list) {
        this.list = list;
    }

    public long getTotal() {
        return total;
    }

    public void setTotal(long total) {
        this.total = total;
    }

    public int getPage() {
        return page;
    }

    public void setPage(int page) {
        this.page = page;
    }

    public int getSize() {
        return size;
    }

    public void setSize(int size) {
        this.size = size;
    }
}
