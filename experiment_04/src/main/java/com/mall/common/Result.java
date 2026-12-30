package com.mall.common;

/**
 * 统一响应结果封装类
 *
 * <p>所有接口都返回该结构，前端可统一处理：
 * code=200 表示成功，其余为错误码。
 *
 * @param <T> 业务数据类型
 */
public class Result<T> {

    /** 成功状态码 */
    public static final int SUCCESS_CODE = 200;
    /** 参数错误状态码 */
    public static final int PARAM_ERROR_CODE = 400;
    /** 未登录 / 登录失效状态码 */
    public static final int UNAUTHORIZED_CODE = 401;
    /** 资源不存在状态码 */
    public static final int NOT_FOUND_CODE = 404;
    /** 服务器内部错误状态码 */
    public static final int ERROR_CODE = 500;

    /** 状态码 */
    private Integer code;
    /** 提示信息 */
    private String message;
    /** 业务数据 */
    private T data;

    public Result() {
    }

    public Result(Integer code, String message, T data) {
        this.code = code;
        this.message = message;
        this.data = data;
    }

    /** 成功（带数据） */
    public static <T> Result<T> success(T data) {
        return new Result<>(SUCCESS_CODE, "操作成功", data);
    }

    /** 成功（无数据） */
    public static <T> Result<T> success() {
        return success(null);
    }

    /** 失败（默认错误码 500） */
    public static <T> Result<T> error(String message) {
        return new Result<>(ERROR_CODE, message, null);
    }

    /** 失败（自定义错误码） */
    public static <T> Result<T> error(int code, String message) {
        return new Result<>(code, message, null);
    }

    public Integer getCode() {
        return code;
    }

    public void setCode(Integer code) {
        this.code = code;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public T getData() {
        return data;
    }

    public void setData(T data) {
        this.data = data;
    }
}
