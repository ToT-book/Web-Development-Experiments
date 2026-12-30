package com.mall.aspect;

import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Pointcut;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.util.StopWatch;
import org.springframework.web.multipart.MultipartFile;

/**
 * 日志切面（AOP）
 *
 * <p>使用 {@code @Aspect} 声明切面，{@code @Around} 环绕通知，
 * 统一拦截 Controller 层所有方法，记录：
 * <ul>
 *   <li>接口入参</li>
 *   <li>接口执行耗时</li>
 *   <li>接口异常信息</li>
 * </ul>
 * 体现了"面向切面编程（AOP）"的核心思想：把横切关注点（日志）与业务逻辑分离。
 */
@Aspect
@Component
public class LogAspect {

    private static final Logger log = LoggerFactory.getLogger(LogAspect.class);

    /** 切点：com.mall.controller 包及其子包下所有方法 */
    @Pointcut("execution(* com.mall.controller..*.*(..))")
    public void controllerPointcut() {
    }

    /** 环绕通知：在目标方法执行前后记录日志与耗时 */
    @Around("controllerPointcut()")
    public Object around(ProceedingJoinPoint joinPoint) throws Throwable {
        StopWatch stopWatch = new StopWatch();
        stopWatch.start();
        String method = joinPoint.getSignature().toShortString();

        log.info("==> 接口调用开始：{} | 参数：{}", method, argsToString(joinPoint.getArgs()));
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

    /** 将方法入参格式化为可读字符串（文件参数单独处理，避免打印二进制内容） */
    private String argsToString(Object[] args) {
        if (args == null || args.length == 0) {
            return "无";
        }
        StringBuilder sb = new StringBuilder();
        for (Object arg : args) {
            if (arg instanceof MultipartFile file) {
                sb.append("文件[").append(file.getOriginalFilename())
                        .append(", ").append(file.getSize()).append("B]");
            } else {
                String text = arg == null ? "null" : arg.toString();
                if (text.length() > 200) {
                    text = text.substring(0, 200) + "...";
                }
                sb.append(text);
            }
            sb.append(", ");
        }
        return sb.substring(0, sb.length() - 2);
    }
}
