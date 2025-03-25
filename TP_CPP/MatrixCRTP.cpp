#include <chrono>
#include <iostream>
#include "InstanceCounter.hpp"
#include <vector>
#include <stdexcept>

template <typename M>
class MatrixExpr {
protected:
    size_t lignes, columns;

public:
    MatrixExpr(size_t l, size_t c) : lignes(l), columns(c) {}
    virtual ~MatrixExpr() = default;

    size_t getRows() const { return lignes; }
    size_t getCols() const { return columns; }

    double operator()(size_t l, size_t c) const {
        return static_cast<const M*>(this)->operator()(l, c);
    }

    double sum() const {
        double total = 0;
        for (size_t i = 0; i < lignes; ++i) {
            for (size_t j = 0; j < columns; ++j) {
                total += (*this)(i, j);
            }
        }
        return total;
    }
};


class Matrix : public MatrixExpr<Matrix>, public InstanceCounter<Matrix> {
private:
    std::vector<double> data;

public:

    Matrix(size_t l, size_t c, double initValue = 0) : MatrixExpr<Matrix>(l, c), data(l * c, initValue) {}

    template <typename T>
    Matrix(const MatrixExpr<T>& matrice) : MatrixExpr<Matrix>(matrice.getRows(),matrice.getCols()), data(matrice.getRows() * matrice.getCols(), 0) {
        for (size_t i = 0; i < matrice.getRows(); ++i) {
            for (size_t j = 0; j < matrice.getCols(); ++j) {
                (*this)(i, j) = matrice(i,j);
            }
        }
    }

    double operator()(size_t l, size_t c) const { return data[l * columns + c]; }
    double& operator()(size_t l, size_t c) { return data[l * columns + c]; }
};

class MatrixAddCounter : public InstanceCounter<MatrixAddCounter> {};

template <typename M1, typename M2>
class MatrixAdd : public MatrixExpr<MatrixAdd<M1, M2>>, public MatrixAddCounter {
private:
    const MatrixExpr<M1>& left;
    const MatrixExpr<M2>& right;

public:
    MatrixAdd(const MatrixExpr<M1>& l, const MatrixExpr<M2>& r)
        : MatrixExpr<MatrixAdd<M1, M2>>(l.getRows(), l.getCols()), left(l), right(r) {}

    double operator()(size_t l, size_t c) const {
        return left(l, c) + right(l, c);
    }
};


template <typename M1, typename M2>
MatrixAdd<M1, M2> operator+(const MatrixExpr<M1>& left, const MatrixExpr<M2>& right) {
    return MatrixAdd<M1, M2>(left, right);
}

int main() {
    const unsigned size{ 10000 };
    Matrix m1{ size, size, 1.e-5 };

    auto start = std::chrono::steady_clock::now();
    Matrix res1{ m1 + m1 };
    auto end = std::chrono::steady_clock::now();
    std::chrono::duration<double> elapsed_seconds = end - start;
    std::cout << "res1.sum() = " << res1.sum() << " in " << elapsed_seconds.count() << "s\n";

    start = std::chrono::steady_clock::now();
    Matrix res2{ m1 + m1 + m1 + m1 };
    end = std::chrono::steady_clock::now();
    elapsed_seconds = end - start;
    std::cout << "res2.sum() = " << res2.sum() << " in " << elapsed_seconds.count() << "s\n";

    start = std::chrono::steady_clock::now();
    Matrix res3{ m1 + m1 + m1 + m1 + m1 + m1 };
    end = std::chrono::steady_clock::now();
    elapsed_seconds = end - start;
    std::cout << "res3.sum() = " << res3.sum() << " in " << elapsed_seconds.count() << "s\n";

    std::cout << "Matrix instances created: " << Matrix::created_count() << "\n";
    std::cout << "Matrix instances deleted: " << Matrix::deleted_count() << "\n";
    std::cout << "MatrixAddCounter instances created: " << MatrixAddCounter::created_count() << "\n";
    std::cout << "MatrixAddCounter instances deleted: " << MatrixAddCounter::deleted_count() << "\n";
}

/*
res1.sum() = 2000 in 0.150242s
res2.sum() = 4000 in 0.163842s
res3.sum() = 6000 in 0.205354s
Matrix instances created: 4
Matrix instances deleted: 0
MatrixAddCounter instances created: 9
MatrixAddCounter instances deleted: 9

On peux constanter c'est plus vite que les codes qu'on avait créé avant. Ca a prit que 0.2 secondes pour faire l'addition de 6 matrices de tailles 10000,10000.
*/
