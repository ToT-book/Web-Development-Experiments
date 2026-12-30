package com.mall.aspect;

import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Pointcut;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.util.StopWatch;

import java.util.Arrays;

/**
 * 日志切面
 *
 * <p>使用 @Aspect 声明切面，@Pointcut 定义切点，@Around 环绕通知统一拦截
 * Controller 层所有方法，记录接口入参、执行耗时与异常信息（横切关注点复用）。
 */
@Aspect
@Component
public class LogAspect {

    private static final Logger log = LoggerFactory.getLogger(LogAspect.class);

    /** 切点：拦截 controller 包下所有方法 */
    @Pointcut("execution(* com.mall.controller..*.*(..))")
    public void controllerPointcut() {
    }

    /** 环绕通知：记录日志与耗时 */
    @Around("controllerPointcut()")
    public Object around(ProceedingJoinPoint joinPoint) throws Throwable {
        StopWatch stopWatch = new StopWatch();
        stopWatch.start();
        String method = joinPoint.getSignature().toShortString();

        log.info("==> 接口调用开始：{} | 参数：{}", method, Arrays.toString(joinPoint.getArgs()));
        try {
            Object result = joinPoint.proceed();
            log.info("<== 接口调用结束：{} | 耗时：{} ms", method, stopWatch.getTotalTimeMillis());
            return result;
        } catch (Throwable throwable) {
            log.error("<== 接口调用异常：{} | 耗时：{} ms | 异常：{}",
                    method, stopWatch.getTotalTimeMillis(), throwable.getMessage());
            throw throwable;
        } finally {
            stopWatch.stop();
        }
    }
}
