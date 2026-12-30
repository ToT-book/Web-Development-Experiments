package com.mall.common;

/**
 * 业务异常
 *
 * <p>业务逻辑中主动抛出的异常，由全局异常处理器统一捕获并转换为响应。
 */
public class BusinessException extends RuntimeException {

    private final int code;

    public BusinessException(String message) {
        this(Result.ERROR_CODE, message);
    }

    public BusinessException(int code, String message) {
        super(message);
        this.code = code;
    }

    public int getCode() {
        return code;
    }
}
