#include <chrono>
#include <iostream>
#include "InstanceCounter.hpp"
#include <vector>

class Matrix : public InstanceCounter<Matrix> {
private:
    size_t lignes, columns;
    std::vector<double> data;

public:
    Matrix(size_t l, size_t c, double initValue = 0) : lignes(l), columns(c), data(l * c, initValue) {}

    size_t getRows() const { return lignes; }
    size_t getCols() const { return columns; }

    double& operator()(size_t l, size_t c) { return data[l * columns + c]; }
    const double& operator()(size_t l, size_t c) const { return data[l * columns + c]; }

    Matrix operator+(const Matrix& other) {
        try {
            if (lignes != other.lignes || columns != other.columns) {
                throw std::invalid_argument("Both Matrices should have the same number of rows and columns");
            }
            Matrix result(lignes, columns);
            for (size_t i = 0; i < lignes; ++i) {
                for (size_t j = 0; j < columns; ++j) {
                    result(i, j) = (*this)(i, j) + other(i, j);
                }
            }
            return result;
        } catch (const std::invalid_argument& e) {
            std::cerr << "Error: " << e.what() << std::endl;
            throw;
        }
    }

    double sum() const {
        double total = 0;
        for (const auto& val : data) total += val;
        return total;
    }
};

int main()
{
    const unsigned size{ 10000 };
    Matrix m1{ size, size, 1.e-5 };
 
    auto start = std::chrono::steady_clock::now();
    Matrix res1{ m1 + m1 };
    auto end = std::chrono::steady_clock::now();
    std::chrono::duration< double > elapsed_seconds = end - start;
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
}

/*
Compile your code with optimizations enabled:
c++ -O3 -o MatrixSimple MatrixSimple.cpp

Output:
res1.sum() = 2000 in 0.209904s
res2.sum() = 4000 in 0.700494s
res3.sum() = 6000 in 1.25117s
Matrix instances created: 10
Matrix instances deleted: 6
*/

/*
Pour la création de la première matrice m1 "Matrix m1{ size, size, 1.e-5 };", ca a créé une instance.
Puis, chaque opération d'addition créé une nouvelle instance. Par exemple la : "Matrix res2{ m1 + m1 + m1 + m1 };"
pour le premier m1 + m1, on créé une instance puis avec le deuxième plus, on créé un autre et à la fin encore une instance.
Pour celle ci alors on créé 4 instances et pour la dernière "Matrix res3{ m1 + m1 + m1 + m1 + m1 + m1 };", il y a 5 instances créé.
En tout, on a 10 instances."

Pour les deletes, on delete les matrices temporaires. Alors si on a "Matrix res3{ m1 + m1 + m1 + m1 + m1 + m1 };", On a m1+m1 qui sera dans une variable temporaire,
et puis on continue jusqu'on aide la dernière qui sera retourné. Alors pour les 5 additions, on a 4 temporaires.C'est le nombre de plus - 1.
Alors 2 pour le res2 et 4 pour pour le res3. On obtient 6 deleted en tout.
*/