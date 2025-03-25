#include <chrono>
#include <iostream>
#include "InstanceCounter.hpp"
#include <vector>
#include <stdexcept>

class MatrixExpr{
protected:
    size_t lignes, columns;

public:
    MatrixExpr(size_t l, size_t c) : lignes(l), columns(c) {}
    virtual ~MatrixExpr() = default;

    size_t getRows() const { return lignes; }
    size_t getCols() const { return columns; }

    virtual double operator()(size_t l, size_t c) const = 0;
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


class Matrix : public MatrixExpr, public InstanceCounter<Matrix> {
private:
    std::vector<double> data;

public:
    Matrix(size_t l, size_t c, double initValue = 0) : MatrixExpr(l, c), data(l * c, initValue) {}

    Matrix(const MatrixExpr& matrice) : MatrixExpr(matrice.getRows(),matrice.getCols()), data(matrice.getRows() * matrice.getCols(), 0) {
        for (size_t i = 0; i < matrice.getRows(); ++i) {
            for (size_t j = 0; j < matrice.getCols(); ++j) {
                (*this)(i, j) = matrice(i,j);
            }
        }
    }

    double operator()(size_t l, size_t c) const override { return data[l * columns + c]; }
    double& operator()(size_t l, size_t c) { return data[l * columns + c]; }
};


class MatrixAdd : public MatrixExpr, public InstanceCounter<MatrixAdd> {
private:
    const MatrixExpr& left;
    const MatrixExpr& right;

public:
    MatrixAdd(const MatrixExpr& l, const MatrixExpr& r) : MatrixExpr(l.getRows(), l.getCols()), left(l), right(r) {}

    double operator()(size_t l, size_t c) const override {
        return left(l, c) + right(l, c);
    }
};


MatrixAdd operator+(const MatrixExpr& left, const MatrixExpr& right) {
    return MatrixAdd(left, right);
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
    std::cout << "MatrixAdd instances created: " << MatrixAdd::created_count() << "\n";
    std::cout << "MatrixAdd instances deleted: " << MatrixAdd::deleted_count() << "\n";
}

/*
res1.sum() = 2000 in 0.417143s
res2.sum() = 4000 in 0.971379s
res3.sum() = 6000 in 1.52291s
Matrix instances created: 4
Matrix instances deleted: 0
MatrixAdd instances created: 9
MatrixAdd instances deleted: 9

On a créé 4 instances de Matrix avec m1, res1, res2, res3. Et on a détruit aucune puisque c'est le return attendu.
Pour le MatrixAdd, c'est une class qui nous donne des matrices temporaires, alors elle nous donne une pour chaque addition. Il y a 9 "+"" en tout alors 9 Instances créés et détruits. 

*/
