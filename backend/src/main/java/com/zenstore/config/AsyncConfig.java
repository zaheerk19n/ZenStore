package com.zenstore.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

import java.util.concurrent.ThreadPoolExecutor;

@Configuration
@EnableAsync
public class AsyncConfig {

    /**
     * Bounded thread pool for asynchronous AI document processing.
     *
     * 2 core threads, up to 4 threads, with a queue capacity of 100.
     * When the queue is full, new tasks are rejected instead of allowing
     * unbounded work to accumulate in memory.
     *
     * During application shutdown, submitted tasks are allowed to finish
     * for up to 30 seconds.
     */
    @Bean(name = "aiExecutor")
    ThreadPoolTaskExecutor aiExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();

        executor.setCorePoolSize(2);
        executor.setMaxPoolSize(4);
        executor.setQueueCapacity(100);
        executor.setThreadNamePrefix("ai-");

        // Reject new AI tasks when the pool and queue are full.
        executor.setRejectedExecutionHandler(
                new ThreadPoolExecutor.AbortPolicy()
        );

        // Gracefully finish submitted tasks during shutdown.
        executor.setWaitForTasksToCompleteOnShutdown(true);
        executor.setAwaitTerminationSeconds(30);

        return executor;
    }
}