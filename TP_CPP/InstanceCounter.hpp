#ifndef INSTANCE_COUNTER_HPP
#define INSTANCE_COUNTER_HPP

#include <iostream>

// Classe CRTP pour compter les instances
template <typename T>
class InstanceCounter {
private:
    inline static int count_ { 0 };

protected:
    ~InstanceCounter() { --count_; }

public:
    InstanceCounter() {
        ++count_;
    }

    InstanceCounter(const InstanceCounter &) {
        ++count_;
    }

    static int instance_count() {
        return count_;
    }
};

#endif