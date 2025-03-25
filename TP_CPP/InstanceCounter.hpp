#ifndef INSTANCE_COUNTER_HPP
#define INSTANCE_COUNTER_HPP

#include <iostream>

template <typename T>
class InstanceCounter {
private:
    inline static int count_ { 0 };
    inline static int count_created { 0 };
    inline static int count_deleted { 0 };

protected:
    ~InstanceCounter() {
        --count_;
        ++count_deleted;
    }

public:
    InstanceCounter() {
        ++count_;
        ++count_created;
    }

    static int created_count() {
        return count_created;
    }

    static int deleted_count() {
        return count_deleted;
    }

    InstanceCounter(const InstanceCounter &) {
        ++count_;
        ++count_created;
    }

    static int instance_count() {
        return count_;
    }
};

#endif