/* Independent observation on a temporary file. No kernel privileges required. */
#ifndef _WIN32
#define _POSIX_C_SOURCE 200809L
#endif
#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
#ifdef _WIN32
#include <io.h>
#include <windows.h>
#define lab_fileno _fileno
#define lab_read _read
static uint64_t now_ns(void)
{
    LARGE_INTEGER ticks, frequency;
    if (!QueryPerformanceFrequency(&frequency) || !QueryPerformanceCounter(&ticks))
        exit(EXIT_FAILURE);
    return (uint64_t)(ticks.QuadPart / frequency.QuadPart) * 1000000000ULL
        + (uint64_t)(ticks.QuadPart % frequency.QuadPart) * 1000000000ULL
        / (uint64_t)frequency.QuadPart;
}
#else
#include <unistd.h>
#include <time.h>
#define lab_fileno fileno
#define lab_read read
static uint64_t now_ns(void)
{
    struct timespec v;
    if (clock_gettime(CLOCK_MONOTONIC, &v) != 0) {
        perror("clock_gettime");
        exit(EXIT_FAILURE);
    }
    return (uint64_t)v.tv_sec * 1000000000ULL + (uint64_t)v.tv_nsec;
}
#endif

int main(void)
{
    FILE *f = tmpfile();
    if (!f) {
        perror("tmpfile");
        return EXIT_FAILURE;
    }
    unsigned char page[4096] = {0};
    if (fwrite(page, 1, sizeof(page), f) != sizeof(page) || fflush(f) ||
        fseek(f, 0, SEEK_SET) || fflush(f)) {
        perror("temporary file");
        fclose(f);
        return EXIT_FAILURE;
    }
    int fd = lab_fileno(f);
    if (fd < 0) {
        perror("fileno");
        fclose(f);
        return EXIT_FAILURE;
    }
    uint64_t start = now_ns();
    int bytes = (int)lab_read(fd, page, sizeof(page));
    uint64_t end = now_ns();
    fclose(f);
    if (bytes != (int)sizeof(page) || end <= start) {
        fputs("Short read or insufficient clock resolution. Retry.\n", stderr);
        return EXIT_FAILURE;
    }
    puts("lane,start_us,end_us,kind,name");
    printf("sys,0,%.3f,call,read 4096 B\n", (double)(end - start) / 1000.0);
    return EXIT_SUCCESS;
}
